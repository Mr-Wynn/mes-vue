<template>
    <div>
        <div class="crumbs">
            <el-breadcrumb separator="/">
                <el-breadcrumb-item>
                    <i class="el-icon-lx-cascades">生产调度</i>
                </el-breadcrumb-item>
            </el-breadcrumb>
        </div>
        <div class="container">
            <div class="handle-box">

                <el-date-picker v-model="query.produceDate" placeholder="生产日期" type="month" class="handle-input mr10" ></el-date-picker>

                <el-select v-model="query.productLine" value-key="id" class="handle-input mr10" >
                    <el-option
                            v-for="item in productLine"
                            :key="item.id"
                            :label="item.lineName"
                            :value="item">
                    </el-option>
                </el-select>

                <el-button type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
                <!--        增加记录        -->

                <el-button type="primary" icon="el-icon-zoom-in" @click="handleAdd">添加</el-button>
                <el-button icon="el-icon-download" @click="exportExcel">导出</el-button>
                <el-button type="danger" icon="el-icon-delete" class="handle-del mr10" @click="delAllSelection">批量删除</el-button>
                <el-button icon="el-icon-upload" @click="handleImport">导入</el-button>
            </div>
            <el-table
                    :data="tableData"
                    border
                    class="table"
                    id="out-table"
                    ref="multipleTable"
                    header-cell-class-name="table-header"
                    @selection-change="handleSelectionChange"
            >
                <el-table-column type="selection" width="55" align="center"></el-table-column>

                <el-table-column type="index" width="55" align="center" label="序号"></el-table-column>
                <el-table-column prop="produceDate" align="center" label="生产日期" ></el-table-column>
                <el-table-column prop="productLine.lineName" align="center" label="产线" ></el-table-column>

                <el-table-column
                        v-for="(item, index) in productList"
                        :key="index"
                        :label="item.productModel"
                        align="center">
                    <template slot-scope="scope">
                        <span>{{scope.row.productsNum[item.productModel]}}</span>
                    </template>
                </el-table-column>


                <el-table-column label="操作"  align="center">
                    <template slot-scope="scope">
                        <el-button
                                type="text"
                                icon="el-icon-edit"
                                @click="handleEdit(scope.$index, scope.row)"
                        >编辑</el-button>
                        <el-button
                                type="text"
                                icon="el-icon-delete"
                                class="red"
                                @click="handleDelete(scope.row)"
                        >删除</el-button>
                    </template>
                </el-table-column>

            </el-table>
            <div class="pagination">
                <el-pagination
                        background
                        layout="total, prev, pager, next"
                        :current-page="query.pageIndex"
                        :page-size="query.pageSize"
                        :total="pageTotal"
                        @current-change="handlePageChange"
                        align="center"
                ></el-pagination>
            </div>
        </div>

        <!-- 编辑弹出框 -->
        <el-dialog title="编辑" :visible.sync="editVisible" width="30%">
            <el-form ref="form" :model="form" :rules="rules" label-width="95px">
                <el-form-item label="生产日期" prop="produceDate" >
                    <el-input v-model="form.produceDate" class="handle-input mr10" :disabled="true"></el-input>
                </el-form-item>

                <el-form-item label="产线" prop="productLine" >
                    <el-input v-model="form.productLine.lineName" class="handle-input mr10" :disabled="true"></el-input>
                </el-form-item>

                <el-form-item
                        v-for="(item, index) in productList"
                        :key="index"
                        :label="item.productModel">
                    <el-input v-model="form.productsNum[item.productModel]" class="handle-select mr10" ></el-input>
                </el-form-item>

            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="editVisible = false">取 消</el-button>
                <el-button type="primary" @click="saveEdit">确 定</el-button>
            </span>
        </el-dialog>
        <!-- 添加弹出框 -->
        <el-dialog title="添加" :visible.sync="addVisible" width="30%">
            <el-form ref="form" :model="form" :rules="rules" label-width="95px">
                <el-form-item label="生产日期" prop="produceDate" >
                    <el-date-picker
                            v-model="form.produceDate"
                            type="date"
                            placeholder="选择日期"
                            class="handle-input mr10">
                    </el-date-picker>
                </el-form-item>

                <el-form-item label="产线" prop="productLine" >
                    <el-select v-model="form.productLine" value-key="id" class="handle-input mr10" >
                        <el-option
                                v-for="item in productLine"
                                :key="item.id"
                                :label="item.lineName"
                                :value="item">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item
                        v-for="(item, index) in productList"
                        :key="index"
                        :label="item.productModel">
                    <el-input v-model="form.productsNum[item.productModel]" class="handle-select mr10" ></el-input>
                </el-form-item>

            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="addVisible = false">取 消</el-button>
                <el-button type="primary" @click="saveAdd">确 定</el-button>
            </span>
        </el-dialog>

        <!--导入生产计划-->
        <el-dialog title="导入生产计划" :visible.sync="importVisible" width="30%">

            <el-form label-width="95px">

                <el-form-item label="计划时间">
                    <el-date-picker
                            v-model="query.produceDate"
                            type="month"
                            placeholder="选择日期">
                    </el-date-picker>
                </el-form-item>

            </el-form>
            <el-upload
                    class="upload-demo"
                    accept=".xlsx"
                    ref="upload"
                    action="/api/plan/updatePlan"
                    :file-list="fileList"
                    :on-exceed="handleExceed"
                    :on-success="handleSuccess"
                    :on-error="handleError"
                    :limit="1"
                    :data="{produceDate:query.produceDate}"
                    :auto-upload="false">
                <i class="el-icon-upload"></i>
                <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            </el-upload>

            <div  class="el-upload__tip" style="margin-bottom: -40px">只能上传xlsx文件,且原有生产计划将被修改</div>
            <span slot="footer" class="dialog-footer">
                <el-button @click="importVisible = false">取 消</el-button>
                <el-button style="margin-left: 10px;" size="small" type="success" @click="submitUpload">上传到服务器</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
    export default {
        name: "scheduling"
    }
</script>

<style scoped>

</style>